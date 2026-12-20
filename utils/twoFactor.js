async function call2Factor(path) {
  const url = `https://2factor.in/API/V1/${process.env.TWOFACTOR_API_KEY}/SMS/${path}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  return response.json();
}

// 2Factor creates the OTP and sends the SMS
async function sendSms(phone) {
  const data = await call2Factor(
    `+91${phone}/AUTOGEN/${encodeURIComponent(process.env.TWOFACTOR_TEMPLATE)}`,
  );

  if (data.Status !== "Success") {
    throw new Error("2Factor: " + data.Details);
  }
  return data.Details; // session id
}

// 2Factor checks the OTP
async function checkOtp(sessionId, otp) {
  const data = await call2Factor(`VERIFY/${sessionId}/${otp}`);
  if (data.Status === "Success" && data.Details === "OTP Matched") return true;
  if (data.Details === "OTP Mismatch" || data.Details === "OTP Expired")
    return false;
  throw new Error("2Factor: " + data.Details);
}

module.exports = {
  sendSms,
  checkOtp,
};
