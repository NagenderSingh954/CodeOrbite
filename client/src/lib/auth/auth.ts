const connectGithub = () => {
    window.location.href =
        `${import.meta.env.VITE_SERVER_URL}/auth/github`;
};
export {connectGithub}