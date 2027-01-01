import express from "express";
import crypto from 'crypto'
import { asynchandler } from "../utils/asynHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponce } from "../utils/ApiResponce";
import { requireGithub } from "../utils/auth.middleware";

let router=express.Router();

const getcontent= async (
    fullname:string,
    path:string='',
    token:string,
    branch:string
)=>{
        const encodedPath = path.split("/")
        .map(encodeURIComponent)
        .join("/");

    let response=await fetch(
        `https://api.github.com/repos/${fullname}/contents${path ? `/${encodedPath}` : ""}?ref=${encodeURIComponent(branch)}`,
        {
            headers:{
                Authorization:`Bearer ${token}`,
                Accept:'application/vnd.github+json'
            }
        }
    )
    if(!response.ok){
         throw new ApiError(response.status, "Failed to fetch contents");
    }
    return await response.json();
}
const getbranches = async (
    fullname: string,
    token: string
) => {
    const response = await fetch(
        `https://api.github.com/repos/${fullname}/branches?per_page=100`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/vnd.github+json"
            }
        }
    );

    if (!response.ok) {
        throw new ApiError(response.status, "Failed to fetch branches");
    }

    return await response.json();
};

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

router.get("/github/user",requireGithub,asynchandler(async (req, res) => {

    const response = await fetch("https://api.github.com/user", {
        headers: {
            Authorization: `Bearer ${req.session.githubToken}`,
            Accept: "application/vnd.github+json"
        }
    });

    if (!response.ok) {
        throw new ApiError(
            response.status,
            "Failed to fetch GitHub user"
        );
    }

    const data = await response.json();
 

    res.status(200).json(
        new ApiResponce(200, data, "GitHub user fetched successfully")
    );

}));
router.get('/github/repo',requireGithub,asynchandler(async(req,res)=>{



    let response =await fetch(
         "https://api.github.com/user/repos?per_page=100&sort=updated",
         {
            headers:{
                Authorization:`Bearer ${req.session.githubToken}`,
                Accept: "application/vnd.github+json"
            }
         }

    )

     if (!response.ok) {
        throw new ApiError(
            response.status,
            "Failed to fetch GitHub repositories"
        );
    }

    const data = await response.json();

    res.status(200).json(
        new ApiResponce(200, data, "Repositories fetched successfully")
    );
}))
router.get('/github/repo/branches', requireGithub, asynchandler(async (req, res) => {

    const { owner, repo } = req.query;
    console.log("owner",owner)

    if (typeof owner !== "string" || typeof repo !== "string") {
        throw new ApiError(400, "Invalid repository details");
    }

    const data = await getbranches(
        `${owner}`,
        req.session.githubToken!
    );

    res.status(200).json(
        new ApiResponce(200, data, "Branches fetched successfully")
    );
}));

router.get('/github/repo/contents',requireGithub,asynchandler(async(req,res)=>{
    let {owner,repo,branch,path}=req.query
      if (
        typeof owner !== "string" ||
        typeof repo !== "string" ||
        typeof branch !== "string" ||
        typeof path !== "string"
    ) {
        throw new ApiError(400, "Invalid repository details");
    }

    let data=await getcontent(`${owner}/${repo}`,path,req.session.githubToken,branch)

    res.status(200).json(
        new ApiResponce(200, data, "Repo content fetched successfully")
    );
}))


export default router