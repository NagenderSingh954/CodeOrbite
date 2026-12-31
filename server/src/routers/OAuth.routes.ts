import express from "express";
import crypto from 'crypto'

let router=express.Router();

router.get("/auth/github",(req,res)=>{
    const clientId = process.env.GITHUB_CLIENT_ID;
    const serverUrl = process.env.SERVER_URL;

if (!clientId || !serverUrl) {
    res.status(500).send("GitHub environment variables are missing");
    return;
}
    let state= crypto.randomBytes(32).toString('hex')
    
    req.session.githubState = state;
    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: `${serverUrl}/auth/github/callback`,
        scope: "repo",
        state: state
    })

    req.session.save((err) => {
        if (err) {
            return res.status(500).send("Session error");
        }

        res.redirect(
            `https://github.com/login/oauth/authorize?${params}`
        );
    });


})
router.get("/auth/github/callback", async (req, res) => {

    const { code, state } = req.query;

    if (!code || !state || state !== req.session.githubState) {
        return res.status(400).send("Invalid OAuth request");
    }

    delete req.session.githubState;

    try {

        const response = await fetch(
            "https://github.com/login/oauth/access_token",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    client_id: process.env.GITHUB_CLIENT_ID,
                    client_secret: process.env.GITHUB_CLIENT_SECRET,
                    code,
                    redirect_uri: `${process.env.SERVER_URL}/auth/github/callback`
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.access_token) {
            return res.status(400).send("GitHub authorization failed");
        }

        req.session.githubToken = data.access_token;

        req.session.save((err) => {
            if (err) {
                return res.status(500).send("Session error");
            }
            console.log("redirecting the user ")
            res.redirect(`${process.env.CLIENT_URL}/github/callback`);
        });

    } catch (error) {
        res.status(500).send("GitHub connection failed");
    }
});
router.get("/github/status", (req, res) => {
    res.json({
        connected: Boolean(req.session.githubToken)
    });
});
export default router