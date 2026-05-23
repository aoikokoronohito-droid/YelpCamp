const Campground = require(`../models/campground`);
const { cloudinary } = require(`../cloudinary`);
const {createGeo} = require("../public/javascripts/createGeo.js");

module.exports.index = async (req, res) => {
    const campgrounds = await Campground.find({});
    res.render(`campgrounds/index`, { campgrounds });
};

module.exports.renderNewForm = (req, res) => {
    res.render(`campgrounds/new`);
};

module.exports.showCampground = async (req, res) => {
    const campground = await Campground.findById(req.params.id)
        .populate({
            path: `reviews`,
            populate: {
                path: `author`
            }
        }).populate(`author`);
    if (!campground) {
        req.flash(`error`, `キャンプ場が見つかりませんでした`);
        return res.redirect(`/campgrounds`);
    }
    res.render(`campgrounds/show`, {
        campground
    })
};

module.exports.createCampground = async (req, res) => {
    const campground = new Campground(req.body.campground);
    await createGeo(req.body.campground.location, campground);
    campground.images = req.files.map(f => ({ url: f.path, filename: f.filename }))
    campground.author = req.user._id;
    await campground.save();
    req.flash(`success`, `新しいキャンプ場を登録したぞはげ`);
    res.redirect(`/campgrounds/${campground._id}`);
};

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findById(req.params.id);
    if (!campground) {
        req.flash(`error`, `キャンプ場が見つかりませんでした`);
        return res.redirect(`/campgrounds`);
    }
    res.render(`campgrounds/edit`, { campground });
}

module.exports.updateCampground = async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findById(id);
    if (!campground.author.equals(req.user._id)) {
        req.flash(`error`, `更新する権限がないぞはげ`);
        return res.redirect(`/campgrounds/${campground._id}`);
    }

    await Campground.findByIdAndUpdate(id, { ...req.body.campground });
    const imgs = req.files.map(f => ({ url: f.path, filename: f.filename }))
    campground.images.push(...imgs);
    await campground.save();
    if (req.body.deleteImages) {
        for (let filename of req.body.deleteImages) {
            await cloudinary.uploader.destroy(filename);
        }
        await campground.updateOne({ $pull: { images: { filename: { $in: req.body.deleteImages } } } })

    }
    req.flash(`success`, `キャンプ場を更新しました`)
    res.redirect(`/campgrounds/${id}`);
}

module.exports.deleteCampground = async (req, res) => {
    const { id } = req.params;
    await Campground.findByIdAndDelete(id);
    req.flash(`success`, `キャンプ場を削除しました`)
    res.redirect(`/campgrounds`);
}