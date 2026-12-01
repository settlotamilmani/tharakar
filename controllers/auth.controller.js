const authService = require('../services/auth.service');

exports.login = async (req, res) => {
  try {
    const result = await authService.login(req.body);
    console.log("result ==> ", result);

    res.status(200).json(result);
  } catch (error) {
  console.log("error ==> ", error);
    res.status(401).json({
      message: error.message
    });
  }
};