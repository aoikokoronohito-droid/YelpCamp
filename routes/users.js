const express = require(`express`);
const router = express.Router();
const { storeReturnTo } = require(`../middleware`);
const passport = require("passport");
const users = require(`../controllers/users`);

router.route(`/register`)
    .get(users.renderRegister)
    .post( users.register);


router.route(`/login`)
    .get(users.renderLogin)
    .post(storeReturnTo, passport.authenticate(`local`, {
    failureFlash: true, failureRedirect: `/login`
    }), users.login);

router.get(`/logout`,users.logout)

module.exports = router;


