const ExpressError = require(`./utils/ExpressError`);
const { campgroundSchema ,reviewSchema} = require(`./schemas`);
const Campground = require(`./models/campground`);
const Review =  require(`./models/review`);
const Joi = require('joi');


module.exports.isLoggedIn = (req, res, next) => {
        if (!req.isAuthenticated()) {
        req.session.returnTo = req.originalUrl; 
        req.flash(`error`, `ログインしてください`);
        return res.redirect(`/login`);
    }
    next();
}

module.exports.storeReturnTo=(req,res,next)=>{
    if(req.session.returnTo){
        res.locals.returnTo = req.session.returnTo;
    }
    next();
}

module.exports.validateCampground = (req, res, next) => {

    const { error } = campgroundSchema.validate(req.body)
    if (error) {
        const msg = error.details.map(detail => detail.message).join(`,`);
        throw new ExpressError(msg, 400)
    } else {
        next();
    }
}

module.exports.isAuthor = async (req, res, next)  =>   {
    const {id}= req.params;
    const campground = await Campground.findById(id);
    if (!campground.author.equals(req.user._id)) {
        req.flash(`error`, `そのアクションの権限がないぞはげ`);
        return res.redirect(`/campgrounds/${id}`);
    }
    next();
}

module.exports.isReviewAuthor = async (req, res, next)  =>   {
    const {id, reviewId}= req.params;
    const review = await Review.findById(reviewId);
    if (!review.author.equals(req.user._id)) {
        req.flash(`error`, `そのアクションの権限がないぞはげ`);
        return res.redirect(`/campgrounds/${id}`);
    }
    next();
}

module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const msg = error.details.map(detail => detail.message).join(`,`);
        throw new ExpressError(msg, 400)
    } else {
        next();
    }
}

const strictQuerySchema = Joi.object().keys({}).unknown(false);

module.exports.validateStrictQuery = (req, res, next) => {
    // req.query（URLの?以降のデータ）をチェック
    const { error } = strictQuerySchema.validate(req.query);
    if (error) {
        // もし1つでも余計なデータが入っていたら、容赦なくエラーにする！
        throw new ExpressError('このURLには余計なパラメータをつけちゃダメだぞ！', 400);
    }
    next();
};