const requireGithub = (req, res, next) => {
    if (!req.session.githubToken) {
        return res.status(401).json({
            message: "GitHub is not connected"
        });
    }

    next();
};
export {requireGithub}