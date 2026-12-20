const rateLimit = require("express-rate-limit");

function limitByPhone(minutes, max) {
  return rateLimit({
    windowMs: minutes * 60 * 1000,

    limit: max,

    keyGenerator: (req) => req.body.phone,

    skipFailedRequests: true,

    message: {
      message: "Too many OTP requests. Please wait.",
    },
  });
}

const onePerMinute = limitByPhone(1, 1);

const fivePerHour = limitByPhone(60, 5);

const perIp = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,

  message: {
    message: "Too many requests. Please try again later.",
  },
});

module.exports = {
  onePerMinute,
  fivePerHour,
  perIp,
};
