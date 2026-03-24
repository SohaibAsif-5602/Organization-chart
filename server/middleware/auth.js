const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'admin-token';

export const loginAdmin = (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    return res.json({
      success: true,
      token: ADMIN_TOKEN,
      user: { username: ADMIN_USERNAME },
    });
  }

  return res.status(401).json({
    success: false,
    msg: 'Invalid username or password',
  });
};

export const requireAdmin = (req, res, next) => {
  const token = req.headers['x-admin-token'];

  if (!token || token !== ADMIN_TOKEN) {
    return res.status(401).json({
      success: false,
      msg: 'Unauthorized. Admin login required.',
    });
  }

  next();
};
