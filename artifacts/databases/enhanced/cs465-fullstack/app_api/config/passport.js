const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/user');

passport.use(

  new LocalStrategy(

    {

      usernameField: 'email'

    },

    async (username, password, done) => {

      try {

       const user = await User.findOne({
                    email: username.trim().toLowerCase()
                }).exec();

                // Verify user credentials
                if (!user || !user.validPassword(password)) {
                    return done(null, false, {
                        message: 'Invalid email or password.'
                    });
                }

                // Upgrade legacy password hashes after successful login
                if (
                    !user.passwordIterations ||
                    user.passwordIterations === 1000
                ) {
                    user.setPassword(password);
                    await user.save();

                    console.log('Legacy password hash upgraded successfully');
                }

                return done(null, user);

      } catch (err) {

        return done(err);

      }

    }

  )

);